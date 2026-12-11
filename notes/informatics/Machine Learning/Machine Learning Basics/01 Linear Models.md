[^Date]: 2024.05.07
[^Title]: Linear Models
[^Tag]: Informatics, Machine Learning, Machine Learning Basics
[^Order]: 1

## 线性回归

### 线性回归问题

给定$n$个样本$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，$x_i\in\mathbb R^{p}$，$y_i\in\mathbb R$，其中$x_i=(x_{i1},\dots,x_{ip})^\top$称为第$i$个样本的输入，$y_i$称为第$i$个样本的标签(label)。在“回归(regression)”问题中，我们希望找到一个函数$f$（称为“模型(model)”），使对于样本里的每个$x_i$，$f(x_i)$都尽可能准确地预测$y_i$，<u>并且在训练集之外的输入上表现一样好</u>。

如果我们预期数据大致以线性的方式分布，那么这就称为一个“线性回归问题(linear regression problem)”。在这里，“问题”预设了一个“关于世界的断言”，从而排除了一类“需要被考虑的可能世界”。在“线性回归问题”里，“数据大致以线性的方式分布”就是一个“关于世界的断言”，它使得我们不必考虑“数据以指数的方式分布”、“数据以二次函数的方式分布”等情况。

“数据大致以线性的方式分布”是“自然语言的关于世界的断言”。把这一断言用不同程度的数学语言形式化，我们得到的是“不同子类的”线性回归问题。一个形式化了的预设通常表现为一个概率分布。

为了配合之后想要介绍的机器学习工具，在本节我们这样形式化线性回归的预设：已知样本的输入分布在$\mathbb{R}^p$空间里，所以设$\beta=(1,\beta_1,\cdots\beta_p) \in \mathbb{R}^{p+1}$（为了计算方便，补了一个常数分量$1$；标签的输入$x_i$也补常数分量$1$）。把样本的标签视为是由$y_i=x_i^\top\beta+\epsilon_i$生成的，其中$\epsilon_i$是噪声。噪声独立同分布，满足正态分布$\epsilon_i\sim\mathcal N(0,\sigma^2)$，也即$p(\epsilon_i)=\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\left(-\dfrac{\epsilon_i^{2}}{2\sigma^{2}}\right)$。其中，正态分布的假设来源于[中心极限定理](/post/294ruc/#中心极限定理)。那么，$y_i\sim\mathcal N(x_i^\top\beta,\sigma^2)$。

在这样的预设下，可以选择$\mathbb{R}^{p+1}$下的线性的模型

$$
f(x;\theta)=x^\top \theta
$$

其中$\theta\in \mathbb{R}^{p+1}$。“寻找$f$”等价于“寻找$\theta$”。令$\theta=(\theta_0,\theta_1,\dots,\theta_p)^\top\in\mathbb R^{p+1}$，也就是要寻找$p+1$个实数$\theta_0,\theta_1,\dots,\theta_p$。其中$\theta_0$称为bias（偏置）。

样本集也可以写成矩阵形式

$$
X=\begin{bmatrix}x_1^\top\\ \vdots\\ x_n^\top\end{bmatrix}\in\mathbb R^{n\times(p+1)}, \,\,\, y=\begin{bmatrix}y_1\\\vdots\\y_n\end{bmatrix}\in\mathbb R^{n}
$$

### 最大似然估计

在上面定义的预设下，<u>模型的最“好”权重$\theta$就应该是$\beta$</u>。然而，我们无法知道世界预设的$\beta$的具体值。我们只能通过样本集来估计$\beta$。机器学习中经常采用常用统计学上称为“最大似然估计(maximum likelihood estimation, MLE)”的方法。它的基本想法是：当估计一个已经建立的模型的参数$\beta$时，最好的估计$\theta$应当使得样本集以最大的概率被采样。

按照预设的概率分布采样得到样本集的概率是$\prod\limits_{i=1}^{n}\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\!\Big(-\dfrac{(x_i^\top\beta-y_i)^{2}}{2\sigma^{2}}\Big)$。最大似然估计意味着，如果令
$$
L(\theta)=\prod\limits_{i=1}^{n}\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\!\Big(-\dfrac{(y_i-x_i^\top\theta)^{2}}{2\sigma^{2}}\Big)
$$
那么应当有
$$
\forall \theta,L(\theta)\leq L(\beta)
$$
可见，“对$\beta$的估计”等价于“对函数$L(\theta)$的最大值点的估计”。$L(\theta)$因此被称为“似然函数(likelihood function)”。

对$L(\theta)$取对数，得$\log L(\theta)=-n\log\big(\sqrt{2\pi}\,\sigma\big)-\dfrac{1}{2\sigma^{2}}\sum\limits_{i=1}^{n}\big(x_i^\top\theta-y_i\big)^{2}$。去掉和$\theta$无关的项，最大化$\log L(\theta)$等价于最小化$\sum\limits_{i=1}^{n}\big(x_i^\top\theta-y_i\big)^{2}$。令
$$
J(\theta)=\|X\theta-y\|^2
$$
求出$J(\theta)$的最小值点$\theta^*$就是我们的目标。在机器学习里，$J(\theta)$称为“目标函数(objective function)”。

### 交叉熵

从信息论的视角看，最大似然估计是在最小化“经验分布”和“模型分布”之间的[交叉熵](/post/5ryouo/#交叉熵)：

用$\hat p_{\text{data}}$表示“经验分布”，它在样本点上的等概率分布，其余位置概率为0。用$p(y\mid x;\theta)$表示“选定参数$\theta$时，模型输入样本$x$时输出$y$的概率”，这就是“模型分布”。根据最大似然估计，要选择最好的$\theta$，只需最大化$\prod\limits_{i=1}^{n} p(y_i\mid x_i;\theta)$，也即最小化$-\sum\limits_{i=1}^{n}\log p(y_i\mid x_i;\theta)$。根据经验分布的定义，这可以写作$-\mathbb{E}_{x\sim \hat p_{\text{data}}}[\log p(y\mid x;\theta)]$，也即$x$在经验分布中采样时模型与标签吻合概率的对数的期望，也就是
$$
-\sum\limits_{x,y}\hat p_{\text{data}}(x)\log p(y\mid x;\theta)
$$
这恰好是模型分布$p(y\mid x;\theta)$相对于经验分布$\hat p_{\text{data}}$的交叉熵。我们知道，交叉熵衡量两个分布之间的某种“距离”。最大似然估计就是在把模型分布拉向经验分布，从而使模型的预测尽量与已有的经验（采得到的训练集）靠近。

> 交叉熵$-\sum p\log q$还可以写作$\sum p\log \dfrac{p}{q}-\sum p\log p$，也就是$D_{\text{KL}}(p\| q)+H(p)$。而在这里，$H(\hat p_{\text{data}})$是定值。因此最大似然估计又等价于在最小化“模型分布”和“经验分布”之间的KL divergence。

### 损失函数

给定一组$\theta$，对于样本$x_i$，记模型预测的结果$f(x_i;\theta)=\hat y_i$。根据最大似然估计，我们要最小化$J(\theta)=\|X\theta-y\|^2$。也就是最小化$\sum\limits_{i=1}^{n}\big(x_i^\top\theta-y_i\big)^2$。也就是最小化$\sum\limits_{i=1}^{n}\big(\hat y_i-y_i\big)^2$。

其中，$(\hat y_i-y_i)^2$这一项是对于单个样本的。机器学习里，称这个函数为“损失函数(loss function)”，记为
$$
\ell(\hat y_i,y_i)=(\hat y_i-y_i)^2
$$
在线性回归里，目标函数恰好等于每个样本上损失函数之和。

### 梯度下降

计算可知，目标函数$J(\theta)$的Hessian矩阵$\nabla^2 J(\theta)=X^\top X\succeq 0$，可见$J(\theta)$是凸函数。因此我们可以用凸优化的方法来求$J(\theta)$的最小值点。[梯度下降](/post/1wj7do/#梯度下降gradient-descent)是最常见的凸优化算法。根据$\nabla J(\theta)=(X\theta-y)^\top X=\sum\limits_{i=1}^{n}\big(x_i^\top\theta-y_i\big)x_i$，梯度下降的迭代$\theta\ \leftarrow\ \theta-\alpha\nabla J(\theta)$在这里就是：
$$
\theta\ \leftarrow\ \theta-\alpha\sum\limits_{i=1}^{n}\big(x_i^\top\theta-y_i\big)x_i
$$
其中$\alpha>0$，在机器学习里称为学习率(learning rate)。

> 以上计算过程中，不失一般性给$J(\theta)$乘了常数$\dfrac{1}{2}$，不影响其最小值点。这样省去了求导后的常数系数。

上面这种梯度下降算法在更新$\theta$时，每次都要遍历全部$n$个样本才更新一次参数，这称为“批量梯度下降(batch gradient descent)”。而实践中$n$通常很大。如果梯度下降需要1000次才收敛，就需要读取整个数据集1000次。

考虑到增量的线性性，梯度下降实际上可以在每个样本点上单独做：
$$
\theta\ \leftarrow\ \theta-\alpha\big(x_i^\top\theta-y_i\big)x_i
$$
不过，如果每次只用一个样本点更新参数，硬件上的计算单元大部分时间都将在空转。此外，从数学上看用单个样本点的更新代替全批量的更新，相当于在曲面上选择了一个下降速度更慢的方向，此时学习率不能开得太大，不然难以收敛。而小的学习率也将意味着更慢的收敛速度。可见，这种在单个样本点上做的更新也不是最佳的方案。

实践中，一个更优的方案是每次选取一个$n$个样本里一个小的子集(batch)，在这些样本上更新参数。这称为“小批量梯度下降(mini-batch gradient descent)”。每次的batch可以从$n$个样本里随机抽取，这称为“随机梯度下降(stochastic gradient descent, SGD)”。从数学上看，这是用一个“<u>带有噪声的</u>梯度方向”代替完全精确的梯度方向，这个下降方向虽然不是“下降最快”的方向，但只需要更小的计算代价，也总体保持下降趋势。在实践中，相比于全批量梯度下降，这是达成训练效果所消耗资源更少的训练方法。

这些关于如何让梯度下降或其他最优化算法做得更好的研究一般称为“优化器(optimizer)”。我们之后还会讨论更多与优化器有关的内容（比如[Adam算法](/post/1i1ima/#adam)）。

> 其实，线性回归里的最优$\theta$可以直接由最小二乘法给出封闭解$\theta=(X^\top X)^{-1}X^\top y$。封闭解虽然能够一步到位、无需调参，但计算量约为$O(np^2+p^3)$，当样本输入维数$p$很大时，这甚至是不可接受的。而梯度下降每次迭代只需$O(np)$。另一方面，线性回归只是一类极其特殊的问题，而绝大多数机器学习问题是没有封闭解的。

## 逻辑回归

### 逻辑回归问题

考虑一个“心脏病预测”的问题。医院根据体检报告来预测1年后是否会有得心脏病的风险。一年后会不会得病将是事实，也即结果可以表示为$\{0,1\}$中的一个元素；而医院的预测则是根据体检报告中有限个指标来预测概率，也即$[0,1]$中的一个实数。之所以要引入概率，是因为患者存在诸多“未被记录”的因素。

假设体检报告记录下的有限个状态可以表示为一个$p+1$维向量，那么预测概率就变成了一个$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，$x_i\in\mathbb R^{p+1}$，$y_i\in \{0,1\}$的回归问题。这类问题称为“逻辑回归问题(logistic regression problem)”。

根据$p+1$维状态$x$和结果$y$建立概率空间，令随机变量$X$表示记录的$p+1$维状态，$Y$表示对应的结果。那么，由贝叶斯公式有$P(Y=1\mid X=x)=\dfrac{P(X=x\mid Y=1)P(Y=1)}{P(X=x)}$，$P(Y=0\mid X=x)=\dfrac{P(X=x\mid Y=0)P(Y=0)}{P(X=x)}$。其中，$P(Y=1)+P(Y=0)=1$，$P(X=x\mid Y=1)+P(X=x\mid Y=0)=1$。联立这四个等式可得
$$
\dfrac{P(Y=1\mid X=x)}{1-P(Y=1\mid X=x)}=\dfrac{P(Y=1)}{1-P(Y=1)}\cdot \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
取对数得
$$
\log\dfrac{P(Y=1\mid X=x)}{1-P(Y=1\mid X=x)}=\log\dfrac{P(Y=1)}{1-P(Y=1)}+\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
定义$\text{logit}(s)=\log\dfrac{s}{1-s}$，则

$$
\text{logit}(P(Y=1\mid X=x))=\text{logit}(P(Y=1))+\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}
$$
其中，$P(X=x\mid Y=1)$，$P(X=x\mid Y=0)$这两项表示一年后会得心脏病和不会得心脏病的人的体检指标的分布状况。仿照线性回归一节里加强预设的做法，我们预设这两个分布都是（多元）正态分布，且两个分布的协方差矩阵相等。也即，存在$\mu_0,\mu_1,\sigma$，满足$P(X=x\mid Y=1)=\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\left(-\dfrac{(x-\mu_1)^2}{2\sigma^2}\right)$，$P(X=x\mid Y=0)=\dfrac{1}{\sqrt{2\pi}\,\sigma}\exp\left(-\dfrac{(x-\mu_0)^2}{2\sigma^2}\right)$。于是，计算可得$\log \dfrac{P(X=x\mid Y=1)}{P(X=x\mid Y=0)}=\dfrac{\mu_1-\mu_0}{\sigma^2}\cdot x-\dfrac{\mu_1^2-\mu_0^2}{2\sigma^2}$。

整理得
$$
\text{logit}(P(Y=1\mid X=x))=\left(\dfrac{\mu_1-\mu_0}{\sigma^2}\right)\cdot x+\left(\text{logit}(P(Y=1))-\dfrac{\mu_1^2-\mu_0^2}{2\sigma^2}\right)
$$

综上可知，在我们的预设下，患者一年后得病的概率可以用一个关于$x$的线性函数来预测。

> 上述推导严格来说应该使用连续随机变量的定理。这里为了方便用离散随机变量做推导。连续版本和离散版本在推导思路上是完全相同的。

### 逻辑回归模型

在我们的预设下，存在$\beta\in \mathbb{R}^{p+1}$使得：（同样扩展常数维为1）
$$
\text{logit}(P(Y=1\mid X=x))=x^\top \beta
$$
也即
$$
P(Y=1\mid X=x)=\dfrac{1}{1+e^{-x^\top \beta}}
$$
这就是逻辑回归的模型
$$
f(x;\theta)=\dfrac{1}{1+e^{-x^\top \theta}}
$$
其中，函数$\sigma(s)=\dfrac{1}{1+e^{-s}}$称为sigmoid函数。

<img src="../../../image/image-20261210022037486.png" alt="image-20261210022037486" style="zoom:50%;" />

同样，我们用最大似然估计求解目标函数（损失函数）。给定参数$\theta$和样本集$\mathcal D=\{(x_i,y_i)\}_{i=1}^{n}$，单个样本$(x_i,y_i)$被采样到的概率为$\mathbb{1}[y_i=1]\cdot f(x_i;\theta)+\mathbb{1}[y_i=0]\cdot\left(1-f(x_i;\theta)\right)=f(x_i;\theta)^{y_i}(1-f(x_i;\theta))^{1-y_i}=\left(\dfrac{1}{1+e^{-x_i^\top \theta}}\right)^{y_i}\left(1-\dfrac{1}{1+e^{-x_i^\top\theta}}\right)^{1-y_i}=\dfrac{e^{y_ix_i^\top \theta}}{1+e^{x_i^\top \theta}}$。因此整个样本集被采样到的概率为
$$
L(\theta)=\prod\limits_{i=1}^{n}\dfrac{e^{y_ix_i^\top\theta}}{1+e^{x_i^\top \theta}}
$$
取对数得$\log L(\theta)=\sum\limits_{i=1}^{n}\left[y_ix_i^\top \theta-\log(1+e^{x_i^\top \theta})\right]$。令目标函数$J(\theta)=-\log L(\theta)$，这关于$\theta$是一个凸函数，可以用梯度下降来求最小值。

> 计算可得，单个样本上的损失函数为$\ell(\hat y_i,y_i)=-\Big[y_i\log\hat y_i+(1-y_i)\log(1-\hat y_i)\Big]$。这恰好是单个样本上模型分布$(\hat y_i,1-\hat y_i)$相对于样本分布$(y_i,1-y_i)$的交叉熵。

$\dfrac{\partial J}{\partial \theta_j}=-\sum\limits_{i=1}^{n}\left[y_i-\dfrac{e^{x_i^\top \theta}}{1+e^{x_i^\top \theta}}\right]x_{ij}=-\sum\limits_{i=1}^{n}(y_i-f(x_i;\theta))x_{ij}$，因此梯度下降的迭代式为
$$
\theta\leftarrow\theta+\alpha\sum\limits_{i=1}^{n}(y_i-f(x_i;\theta))x_i
$$

这个迭代式同样可以应用随机梯度下降。

### 二分类问题

逻辑回归的样本集里，标签是二元的。从数据上看，它对应一个“二分类问题(binary classification problem)”：根据体检数据，把患者分为会得我们可以很方便的为预测概率的逻辑回归模型增加

【TODO，线性分类面的解释（贝叶斯分类器），和感知机对比】

### 多分类问题

【TODO，推出softmax，和argmax对比】

## 参考资料

[1] Andrew Ng - Machine Learning
[2] Stanford CS229 Notes - Machine Learning
[3] Cornfield, J. (1962). Joint dependence of risk of coronary heart disease on serum cholesterol and systolic blood pressure: a discriminant function analysis
[4] Fisher, R. A. (1922). On the mathematical foundations of theoretical statistics
[5] Prentice, R. L., & Pyke, R. (1979). Logistic disease incidence models and case-control studies





